import Home from "./pages/Home/Home.jsx";
import Login from "./pages/Login/login.jsx";
import SignUp from "./pages/SignUp/signup.jsx";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

const App = () => {
  const routes = (
    <Router>
      <Routes>
        <Route path="/" exact element={<Home />} />
        <Route path="/login" exact element={<Login />} />
        <Route path="/signup" exact element={<SignUp />} />
      </Routes>
    </Router>
  );

  return <div>{routes}</div>;
};

export default App;
