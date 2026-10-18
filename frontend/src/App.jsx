import { useEffect, useState } from "react"; 
 
function App() { 
  const [message, setMessage] = useState("Loading..."); 
 
  useEffect(() => { 
    fetch("/api") 
      .then(res => res.json()) 
      .then(data => setMessage(data.message)); 
  }, []); 
 
  return ( 
    <div style={{padding:40}}> 
      <h1>React Frontend Running Successfully.</h1> 
      <h2>Backend says: {message}</h2> 
    </div> 
  ); 
} 
 
export default App;