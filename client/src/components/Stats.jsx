import React from 'react'

const stats = [
  { num: '8+', label: 'Core Modules' },
  { num: '2',  label: 'User Roles' },
  { num: '100%', label: 'Paperless Operations' },
  { num: 'MERN', label: 'Full Stack System' },
]

const Stats = () => {
  return (
    <section className="bg-primary">
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-0">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="text-center py-10 px-6 border-r border-white/10 last:border-r-0"
          >
            <p className="text-3xl font-bold text-white mb-1">{stat.num}</p>
            <p className="text-sm text-white/60">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Stats