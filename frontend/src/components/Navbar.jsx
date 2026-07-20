import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🏥 LexVault</Link>
      {user && (
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/documents">Documents</Link>
          <Link to="/upload">Upload</Link>
          <Link to="/family">Family</Link>
          <span className="nav-user">Hi, {user.name}</span>
          <button onClick={handleLogout} className="btn-link">Logout</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
