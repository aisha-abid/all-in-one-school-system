import React from 'react'

const Heading = ({text, level=1,  className=""}) => {
    const Tag = `h${level}`;
    const base="font-sans font-bold ";
    const sizes={
        1: "text-4xl",
        2: "text-3xl",
        3: "text-2xl",
    };
  return (
    <Tag className={`${base} ${sizes[level]} ${className}`}>{text}</Tag>
  )
}

export default Heading