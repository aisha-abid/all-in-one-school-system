import { FiSearch } from 'react-icons/fi'

const Search = ({searchTerm, onSearchChange, placeholder}) => {
  return (
    <div className='app-panel flex w-full items-center gap-2 px-3 py-2 transition-all duration-200 focus-within:ring-2 focus-within:ring-primary/15'>
        <FiSearch className='text-primary/70' />
        <input type="text"
        placeholder={placeholder || "Search..."}
        className='flex-1 bg-transparent text-sm text-secondary placeholder:text-secondary/40 focus:outline-none'
        value={searchTerm}
        onChange={(e)=> onSearchChange(e.target.value)}
        />
    </div>
  )
}

export default Search
