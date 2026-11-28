
import './Text.css';

interface TextProps {
  children: React.ReactNode;
  variant?: 'title' | 'body' | 'caption';
  className?: string;
}

function Text({
  children,
  variant = 'body',
  className = '',
}: TextProps) {
  return (
    <p className={`common-text ${variant} ${className}`}>
      {children}
    </p>
  );
}

export default Text;
