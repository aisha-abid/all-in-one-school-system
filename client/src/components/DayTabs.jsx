import React from 'react'
import Button from './Button';


const DayTabs = ({selectedDay,setSelectedDay}) => {
    const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return (
    <div className="flex flex-wrap gap-2">
       {days.map((day) => (
        <Button
          key={day}
          text={day}
          onClick={() => setSelectedDay(day)}
          size="sm"
          variant={selectedDay === day ? "primary" : "ghost"}
          className="!min-h-10"
        />
    
      ))}
    </div>
  )
}

export default DayTabs
