import { Routes, Route, Navigate } from "react-router-dom";
import Rooms from "./pages/Rooms";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Home from "./pages/Home";


function App() {
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/rooms" element={<Rooms />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>

  );
}

export default App;
