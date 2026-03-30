import { useSelector } from "react-redux"

const ClassSelect = ({ selectedClass, onClassChange, disabled = false, placeholder = "All Classes", className = "" }) => {
    const classes=useSelector(
        (state)=> state.classes.classes
    );
  return (
        <select
          value={selectedClass ?? ""}
          onChange={(e) => onClassChange(e.target.value)}
          disabled={disabled}
          className={`app-select ${className}`}
        >
          <option value="">{placeholder}</option>
          {classes.map((cls) => (
            <option key={cls._id} value={cls._id}>
              {cls.name}
            </option>
          ))}
        </select>
  )
}

export default ClassSelect

