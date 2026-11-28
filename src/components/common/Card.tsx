
import './Card.css';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`common-card ${className}`}>
      {children}
    </div>
  );
}

export default Card;
