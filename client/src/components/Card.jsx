// import React from 'react'

// const Card = ({icon,title,description,onClick}) => {
//   return (
//     <div
//     onClick={onClick}
//     className='w-100 cursor-pointer bg-white/10 p-5 rounded-xl shadow-md hover:shadow-lg transition-all flex flex-col gap-3'>
//         <div className='text-4xl'>{icon}</div>
//         <h2 className='text-xl font-semibold'>{title}</h2>
//         <p className='text-sm text-gray-600'>{description}</p>


//     </div>
//   )
// }

// export default Card
import React from 'react'

const Card = ({
  icon,
  title,
  description,
  onClick,
  variant = "default",
  className = "",
}) => {
  const isInteractive = typeof onClick === "function"

  const variants = {
    default: "border-primary/10 bg-white/90 text-secondary shadow-sm",
    dark:    "border-secondary/20 bg-secondary text-white shadow-md",
    soft:    "border-primary/10 bg-light text-secondary shadow-sm",
    accent:  "border-accent/40 bg-accent/90 text-secondary shadow-md",
  }

  const titleColor = {
    default: "text-secondary",
    dark:    "text-white",
    soft:    "text-secondary",
    accent:  "text-secondary",
  }

  const descColor = {
    default: "text-gray-500",
    dark:    "text-white/75",
    soft:    "text-gray-500",
    accent:  "text-secondary/70",
  }

  const iconWrap = {
    default: "bg-primary/10 text-primary ring-1 ring-primary/10",
    dark:    "bg-white/10 text-white ring-1 ring-white/10",
    soft:    "bg-primary/10 text-primary ring-1 ring-primary/10",
    accent:  "bg-white/35 text-secondary ring-1 ring-white/20",
  }

  const glow = {
    default: "from-primary/5 via-white to-highlight/10",
    dark:    "from-white/10 via-transparent to-white/5",
    soft:    "from-primary/5 via-white to-accent/10",
    accent:  "from-white/20 via-transparent to-highlight/10",
  }

  const Component = isInteractive ? "button" : "div"

  return (
    <Component
      onClick={onClick}
      type={isInteractive ? "button" : undefined}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[28px] border p-6 text-left transition-all duration-300 ${
        variants[variant]
      } ${
        isInteractive
          ? "cursor-pointer hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary/30"
          : ""
      } ${className}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${glow[variant]} opacity-90`} />
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-white/20 blur-3xl transition-transform duration-300 group-hover:scale-125" />

      <div className="relative flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${iconWrap[variant]}`}>
            {icon}
          </div>
          {isInteractive && (
            <div className="rounded-full border border-current/10 bg-white/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400 transition-all duration-300 group-hover:border-primary/20 group-hover:text-primary">
              Open
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h2 className={`text-lg font-bold tracking-tight ${titleColor[variant]}`}>{title}</h2>
          <p className={`text-sm leading-6 ${descColor[variant]}`}>{description}</p>
        </div>

        {isInteractive && (
          <div className="mt-auto flex items-center gap-2 pt-2 text-sm font-semibold text-primary transition-transform duration-300 group-hover:translate-x-1">
            <span>Open Module</span>
            <span aria-hidden="true">-&gt;</span>
          </div>
        )}
      </div>
    </Component>
  )
}

export default Card
