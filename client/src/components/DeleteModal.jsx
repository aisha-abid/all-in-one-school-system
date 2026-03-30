// import React from 'react'
// import Button from './Button';


// const DeleteModal = ({onClose,onConfirm,message="Are you sure you want to delete this item?"}) => {
//   return (
//     <div className='fixed inset-0 bg-black/10 bg-opacity-40 flex items-center justify-center'>
//         <div className='bg-white p-6 rounded-lg shadow-lg w-96'>
//             <p className='text-lg font-semibold mb-4'>{message}</p>
//              <div className='flex justify-end gap-2 mt-3'>
//                     <Button text="Cancel" variant='secondary' onClick={onClose}/>
//                     <Button text="Yes" variant='primary' type="submit" 
//                     onClick={()=>{
//                     onConfirm(),
//                     onClose()
//                     }}/>
//                  </div>
//         </div>
//     </div>
//   )
// }

// export default DeleteModal
import React from 'react'
import Button from './Button'

const DeleteModal = ({ onClose, onConfirm, message = "Are you sure you want to delete this item?", isOpen }) => {
  
  // ── Agar isOpen false hai toh kuch render nahi ──
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        
        {/* Icon */}
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto">
          <span className="text-red-500 text-xl">!</span>
        </div>

        {/* Message */}
        <div className="text-center">
          <h3 className="text-base font-bold text-gray-800 mb-1">Confirm Delete</h3>
          <p className="text-sm text-gray-500">{message}</p>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-3 pt-2">
          <Button text="Cancel" variant="secondary" size="sm" onClick={onClose} />
          <Button
            text="Yes, Delete"
            variant="danger"
            size="sm"
            onClick={onConfirm}
          />
        </div>

      </div>
    </div>
  )
}

export default DeleteModal

