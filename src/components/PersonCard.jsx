import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

function PersonCard({ person }) {
  return (
    <Link className="person-card" to={ROUTES.actor(person.id)} aria-label={`Open ${person.name}`}>
      <div className="person-card__image-shell">
        <img className="person-card__image" src={person.image} alt={person.name} loading="lazy" />
      </div>
      <div className="person-card__body">
        <h3>{person.name}</h3>
        <p>{person.knownForDepartment}</p>
        <span>{person.knownFor}</span>
      </div>
    </Link>
  );
}

export default PersonCard;
