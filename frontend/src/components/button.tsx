type ButtonProps = {
  label?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export default function Button({
  label = "Button",
  type = "button",
  onClick,
  disabled = false,
  loading = false,
  className = "",
}: ButtonProps) {
  const buttonClassName = className ? className : "bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer";
  
  return (
    <button 
      className={buttonClassName}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      >
        {label}
      </button>
  );
}