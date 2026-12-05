import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import { AuthProvider } from './authContext'
import ProjectRoutes from './Routes'
import { BrowserRouter as Router } from 'react-router-dom'


createRoot(document.getElementById('root')).render(
  <Router>
  <AuthProvider>
    
  <ProjectRoutes/>
   
      
  </AuthProvider>
   </Router>
  
 
)
