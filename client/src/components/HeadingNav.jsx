import React from 'react'

const HeadingNav = ({text}) => {
  return (
    <div className='rounded-[28px] bg-secondary px-4 py-4 text-center text-lg font-bold text-white shadow-sm sm:text-xl md:px-6 md:py-5 md:text-3xl'>
      {text}
    </div>
  )
}

export default HeadingNav
