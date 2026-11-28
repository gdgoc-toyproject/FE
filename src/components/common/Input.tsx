
import './Input.css';

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'number';
  disabled?: boolean;
}

function Input({
  value,
  onChange,
  placeholder = '내용을 입력하세요.',
  type = 'text',
  disabled = false,
}: InputProps) {
  return (
    <input
      className="common-input"
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}

export default Input;
