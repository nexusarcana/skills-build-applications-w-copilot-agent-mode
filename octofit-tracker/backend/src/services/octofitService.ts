import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Activity input is required');
  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || typeof teamId !== 'string' || typeof type !== 'string' || typeof minutes !== 'number') {
    throw httpError(400, 'Activity requires userId, teamId, type, and minutes');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'Activity references must be valid IDs');
  }
  if (!type.trim() || !Number.isFinite(minutes) || minutes < 1) {
    throw httpError(400, 'Activity type and minutes are invalid');
  }
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) throw httpError(404, 'Activity references an unknown user or team');

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input) || typeof input.name !== 'string' || !input.name.trim()) {
    throw httpError(400, 'Team name is required');
  }
  const mascot = typeof input.mascot === 'string' ? input.mascot.trim() : '';
  if (!mascot) throw httpError(400, 'Team mascot is required');

  const membersInput = Array.isArray(input.members) ? input.members : [];
  if (membersInput.some((member) => typeof member !== 'string' || !mongoose.isValidObjectId(member))) {
    throw httpError(400, 'Team members must contain valid IDs');
  }
  const memberIds = await User.find({ _id: { $in: membersInput } }).distinct('_id');
  if (memberIds.length !== membersInput.length) throw httpError(404, 'Team references an unknown member');

  const team = await Team.create({ name: input.name.trim(), mascot, members: memberIds });
  return team.toObject();
}

export async function getLeaderboard() {
  const teams = await Team.find().lean();
  const activities = await Activity.find().lean();
  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totals.get(team._id.toString()) ?? 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw httpError(404, 'Unknown user');

  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean();
  const activityTypes = recentActivities.map((activity) => activity.type);
  let focus = user.fitnessGoal;
  if (activityTypes.includes('strength')) focus = 'strength';
  else if (activityTypes.some((type) => type === 'run' || type === 'cycle' || type === 'walk')) focus = 'endurance';
  if (focus === 'mobility') {
    const mobilityWorkout = await Workout.findOne({ focus: 'mobility' }).lean();
    if (mobilityWorkout) return [{ ...mobilityWorkout, reason: 'Matches your mobility goal and recent activity pattern.' }];
  }

  let suggestions = await Workout.find({ focus }).lean();
  if (suggestions.length === 0) suggestions = await Workout.find().lean();
  if (suggestions.length === 0) return [];

  const reason = activityTypes.length
    ? `Based on your recent ${activityTypes[0]} activity and ${focus} goal.`
    : `Based on your ${focus} goal.`;
  return [{ ...suggestions[0], reason }];
}

export { User };
