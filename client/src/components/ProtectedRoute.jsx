import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom";


const ProtectedRoute=({children,allowedRoles})=>{
const {isAuthenticated,user,authChecked}=useSelector(state=>state.auth);
if(!authChecked){
    return (
        <div className="flex min-h-screen items-center justify-center bg-light text-secondary">
            Checking session...
        </div>
    );
}
if(!isAuthenticated){
    return <Navigate to="/" replace/>;

}
if(allowedRoles && !allowedRoles.includes(user?.role)){
    const fallbackPath =
      user?.role === "principal"
        ? "/admin"
        : user?.role === "assistant"
        ? "/assistant"
        : "/";

    return <Navigate to={fallbackPath} replace/>;
}
return children;
};
export default ProtectedRoute;
