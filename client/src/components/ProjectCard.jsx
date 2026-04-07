import { Link } from 'react-router-dom';
import './ProjectCard.css';

export default function ProjectCard({ project }) {
  const { title, location, price, description, image_url, villa_type, sqft, bedrooms } = project;

  return (
    <div className="project-card card">
      <div className="project-card__img">
        <img
          src={image_url || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600'}
          alt={title}
          loading="lazy"
        />
        {villa_type && <span className="project-card__type">{villa_type}</span>}
      </div>
      <div className="project-card__body">
        <div className="project-card__meta">
          <span className="project-card__location">📍 {location}</span>
          {sqft > 0 && <span className="project-card__sqft">{sqft.toLocaleString()} sqft</span>}
        </div>
        <h3 className="project-card__title">{title}</h3>
        {description && (
          <p className="project-card__desc">
            {description.length > 120 ? description.slice(0, 120) + '…' : description}
          </p>
        )}
        <div className="project-card__footer">
          <div className="project-card__price">{price}</div>
          <Link to="/contact" className="btn btn-gold btn-sm">Enquire</Link>
        </div>
      </div>
    </div>
  );
}
