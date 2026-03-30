import React from 'react'
import Card from './Card'

const modules = [
  { icon: '📋', title: 'Attendance System',    description: 'Track teacher & student attendance daily with present, absent, late and leave options. Auto-generate monthly reports.' },
  { icon: '💰', title: 'Fee Management',       description: 'Set class-wise fee structures, record payments, track pending dues, apply discounts and generate collection reports.' },
  { icon: '💼', title: 'Salary Management',    description: 'Define and record monthly staff salaries, mark paid or unpaid, generate salary slips and yearly expense summaries.' },
  { icon: '📦', title: 'Stationery & Stock',   description: 'Record student purchases, auto-update stock levels, manage payment status and get low stock alerts.' },
  { icon: '📚', title: 'Academic Planning',    description: 'Plan terms, define syllabi, track completion progress and schedule monthly and term assessments.' },
  { icon: '📊', title: 'Student Progress',     description: 'Record test marks subject-wise, auto-calculate grades and percentages, view class-wise performance comparisons.' },
  { icon: '🏦', title: 'Cash Book',            description: 'Manage all deposits and withdrawals, auto-calculate balance and view date-wise transaction ledger.' },
  { icon: '👨‍🎓', title: 'Student Records',    description: 'Manage admissions, withdrawals, class promotions and complete student profiles with academic history.' },
  { icon: '💸', title: 'Expense Tracking',     description: 'Categorize and record all school expenses, generate monthly and yearly financial summaries.' },
]

const Modules = () => {
  return (
    <section id="modules" className="bg-light px-6 py-20">
      <div className="max-w-6xl mx-auto">

        <div className="text-center mb-12">
          <span className="inline-block bg-primary/10 text-primary text-xs font-medium px-4 py-1.5 rounded-full mb-4">
            What's Included
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-4">
            Everything a School Needs
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm leading-relaxed">
            From daily attendance to yearly financial reports — all managed from one organized, secure dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod, i) => (
            <Card
              key={i}
              icon={mod.icon}
              title={mod.title}
              description={mod.description}
              variant="default"
            />
          ))}
        </div>

      </div>
    </section>
  )
}

export default Modules