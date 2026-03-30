import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import HeadingNav from "../components/HeadingNav";
import { useSelector } from "react-redux";

const StockManage = () => {
  const navigate=useNavigate();
  const user = useSelector(state => state.auth.user);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";
  return (
     <div>
      <HeadingNav text="Stock Management"/>
      <div className='flex gap-6 p-10 flex-wrap text-dark'>
        <Card
        onClick={()=>navigate(`${basePath}/stock`)}
         title="Stock Management"
         icon={<svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
  <path d="M12 2L1 7l11 5 9-4.09V17h2V7L12 2z"></path>
  <path d="M11 12.98L3.5 9.36 3 9.59v2.65L11 16l8-3.76V9.53l-.5-.26L11 12.98z"></path>
</svg>}
        description="Add items, update quantity, and manage inventory."
        />           
                <Card
        onClick={()=>navigate(`${basePath}/student-purchase`)}
        title="Stock Purchase record"
        icon={<svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
  <path d="M7 2v2H5a2 2 0 00-2 2v2h18V6a2 2 0 00-2-2h-2V2h-2v2H9V2H7z"></path>
  <path d="M3 10v10a2 2 0 002 2h14a2 2 0 002-2V10H3zm5 3h4v4H8v-4z"></path>
</svg>
}
description="Track which student received which item and quantity."
        />
      </div>
    </div>
  )
}

export default StockManage
