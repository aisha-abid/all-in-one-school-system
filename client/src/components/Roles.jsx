import React from 'react'

const roles = [
  {
    avatar: '👨‍💼',
    bg: 'bg-primary/10',
    name: 'Principal',
    title: 'Super Admin — Full Control',
    color: 'text-primary',
    features: [
      'Manage all school records',
      'View and export financial reports',
      'Control fee & salary data',
      'Promote students & manage terms',
      'Full edit and delete permissions',
    ],
    border: 'border-primary/30',
  },
  {
    avatar: '👩‍💻',
    bg: 'bg-accent/20',
    name: 'Assistant',
    title: 'Day-to-day Operations',
    color: 'text-secondary',
    features: [
      'Mark daily attendance',
      'Record stationery purchases',
      'Update syllabus progress',
      'Enter student test marks',
      'View reports (no editing)',
    ],
    border: 'border-accent/40',
  },
]

const Roles = () => {
  return (
    <section id="roles" className="bg-white px-6 py-20">
      <div className="max-w-4xl mx-auto">

        <div className="text-center mb-12">
          <span className="inline-block bg-primary/10 text-primary text-xs font-medium px-4 py-1.5 rounded-full mb-4">
            User Roles
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-secondary">
            Built for Two Roles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.map((role) => (
            <div
              key={role.name}
              className={`bg-light border-2 ${role.border} rounded-2xl p-7 shadow-sm hover:shadow-md transition-all`}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-full ${role.bg} flex items-center justify-center text-2xl`}>
                  {role.avatar}
                </div>
                <div>
                  <p className={`font-bold text-base ${role.color}`}>{role.name}</p>
                  <p className="text-xs text-gray-400">{role.title}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {role.features.map((f) => (
                  <div key={f} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-primary text-xs">✓</span>
                    </div>
                    <p className="text-sm text-gray-600">{f}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default Roles