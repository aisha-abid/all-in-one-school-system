import React from 'react'
import Navbar from '../components/Navbar'
import Hero from '../components/HerSection'
import Stats from '../components/Stats'
import Modules from '../components/Modules'
import Roles from '../components/Roles'
import CTA from '../components/Cta'

const HomePage = () => {
  return (
    <div className="min-h-screen font-sans">
      <Navbar />
      <Hero />
      <Stats />
      <Modules />
      <Roles />
      <CTA />
    </div>
  )
}

export default HomePage