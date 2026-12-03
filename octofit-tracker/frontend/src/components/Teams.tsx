import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CapabilityCard title="Teams" description="Manage teams and members." />;
  if (error) return <section><h2 className="h4">Teams</h2><div role="alert" className="alert alert-danger">{error}</div></section>;
  if (teams.length === 0) return <section><h2 className="h4">Teams</h2><p>No teams are available.</p></section>;

  return (
    <section>
      <h2 className="h4">Teams</h2>
      <ul className="list-group">
        {teams.map((team) => (
          <li className="list-group-item" key={team.name}>
            {team.name}{team.mascot ? ` — ${team.mascot}` : ''}
          </li>
        ))}
      </ul>
    </section>
  );
}
