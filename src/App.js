import React, {useState, useEffect} from 'react';
import logo from './images/logo.svg';
import './css/App.css';
import SyncLoader from 'react-spinners/SyncLoader';

const App = () => {
  //function
  const [loading, setLoading] = useState(false);

  useEffect(() =>{
  setLoading(true);
  setTimeout(() =>{ setLoading(false)},5000)

  }, [])
  return (

    <div className="App">
      { loading ? 
      (<SyncLoader

      size = {15}
      colour = {"black"}
      loading={loading} />) : (<header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
       >
          Learn React
        </a>
      </header>) 
       
      }
      
    </div>
  );
}

export default App;
