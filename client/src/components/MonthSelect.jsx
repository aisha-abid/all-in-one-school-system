const MonthSelect = ({month,year,onMonthChange,onYearChange,useMonthNames = false}) => {

const months=[
        { label: "All months", value: "" },
        { label: "January", value: "1" },
        { label: "February", value: "2" },
        { label: "March", value: "3" },
        { label: "April", value: "4" },
        { label: "May", value: "5" },
        { label: "June", value: "6" },
        { label: "July", value: "7" },
        { label: "August", value: "8" },
        { label: "September", value: "9" },
        { label: "October", value: "10" },
        { label: "November", value: "11" },
        { label: "December", value: "12" },
      
       
    ]

    const currentYear=new Date().getFullYear()
    const years=[currentYear -1, currentYear,currentYear + 1, currentYear + 2]
  return (
    <div className='flex items-center gap-2'>
        {/* Month */}
        <select 
        value={month}
        onChange={(e)=>onMonthChange(e.target.value)}
        className='border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm hover:shadow-md'>
            {months.map((month,index)=>(
                <option
                  key={index}
                  value={
                    month.value === ""
                      ? ""
                      : (useMonthNames ? month.label : month.value)
                  }
                >
                  {month.label}
                </option>
            ))}
        </select>

        {/* Year */}
        <select
        value={year}
        onChange={(e)=>onYearChange(Number(e.target.value))}
        className="border border-gray-300 rounded-lg px-3 py-2"
        >
        {years.map((y)=>(
            <option key={y}>{y}</option>
        ))}
        </select>
    </div>
  )
}


export default MonthSelect
