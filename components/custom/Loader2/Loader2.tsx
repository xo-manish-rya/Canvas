"use client"
import "./Loader.css"

const Loader2 = () => {
  return (
    <div className='loader2'>
        {
            Array.from({length: 12}, (_,index) => (
                <div key={index} className={`bar${index}`}></div>
            ))
        }
    </div>
  )
}

export default Loader2