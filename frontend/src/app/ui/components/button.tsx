type ButtonProps = {
  label?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
}

export default function Button({
  label = "Button",
  type = "button",
  onClick,
  disabled = false
}: ButtonProps) {
  return (
    <button 
      className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer"
      type={type}
      onClick={onClick}
      disabled={disabled}>
        {label}{disabled ? '...' : ''}
      </button>
  );
}