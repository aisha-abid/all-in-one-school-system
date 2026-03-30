import React from 'react'

const Para = ({text, className=""}) => {
  return (
    <p className={`text-gray-600 font-sans leading-relaxed ${className}`}>{text}</p>
  )
}

export default Para