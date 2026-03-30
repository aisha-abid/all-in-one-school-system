// import React from 'react'

// const Button = ({ text, onClick, className = "", variant = "accent", type = "button", disabled = false, size = "md" }) => {

//   const base = "inline-flex items-center justify-center font-semibold rounded-3xl transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none w-fit whitespace-nowrap";

//   const variants = {
//     primary:   "bg-primary text-white hover:bg-blue-700 shadow-sm",
//     secondary: "bg-gray-600 text-white hover:bg-gray-700 shadow-sm",
//     accent:    "bg-accent text-white hover:bg-amber-600 shadow-sm",
//     danger:    "bg-red-500 text-white hover:bg-red-600 shadow-sm",
//     ghost:     "bg-transparent text-primary border border-primary hover:bg-primary hover:text-white",
//     success:   "bg-green-500 text-white hover:bg-green-600 shadow-sm",
//   };

//   const sizes = {
//     sm:  "text-xs px-3 py-1.5",
//     md:  "text-sm px-5 py-2",
//     lg:  "text-base px-7 py-3",
//   };

//   return (
//     <button
//       type={type}
//       onClick={onClick}
//       disabled={disabled}
//       className={`${base} ${variants[variant] || variants.accent} ${sizes[size] || sizes.md} ${className}`}
//     >
//       {text}
//     </button>
//   );
// };

// export default Button;
import React from 'react'

const Button = ({ text, onClick, className = "", variant = "primary", type = "button", disabled = false, size = "md" }) => {

  const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none w-fit max-w-full whitespace-nowrap shadow-sm";

  const variants = {
    primary:      "border-primary bg-primary text-white hover:-translate-y-0.5 hover:bg-secondary hover:border-secondary hover:shadow-lg",
    secondary:    "border-secondary bg-secondary text-white hover:-translate-y-0.5 hover:opacity-95 hover:shadow-lg",
    accent:       "border-accent bg-accent text-secondary hover:-translate-y-0.5 hover:bg-accent/90 hover:shadow-lg",
    highlight:    "border-highlight bg-highlight text-white hover:-translate-y-0.5 hover:bg-highlight/90 hover:shadow-lg",
    danger:       "border-red-500 bg-red-500 text-white hover:-translate-y-0.5 hover:bg-red-600 hover:border-red-600 hover:shadow-lg",
    ghost:        "border-primary/20 bg-white text-primary hover:-translate-y-0.5 hover:border-primary hover:bg-primary/5 hover:shadow-md",
    ghost_accent: "border-accent/40 bg-white text-secondary hover:-translate-y-0.5 hover:border-accent hover:bg-accent/10 hover:shadow-md",
    outline:      "border-white/60 bg-transparent text-white hover:-translate-y-0.5 hover:bg-white hover:text-primary hover:shadow-lg",
    success:      "border-emerald-600 bg-emerald-600 text-white hover:-translate-y-0.5 hover:bg-emerald-700 hover:border-emerald-700 hover:shadow-lg",
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3 text-base",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
    >
      {text}
    </button>
  );
};

export default Button;
