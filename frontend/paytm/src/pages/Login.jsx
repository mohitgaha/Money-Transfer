import React , {useState} from 'react' ; 
import axios from  'axios';
import { Navigate, useNavigate } from 'react-router-dom';
export default function Login(){
    const [username , setUsername] = useState('')
    const [password ,setPassword ] = useState('')
    const [loading , setLoading] = useState(false)
    const Navigate = useNavigate();
    const handlelogin = async()=>{
        setLoading(true)
        try{
            const response = await axios.post("http://localhost:3000/api/auth/login",{
                username, 
                password
            })
            localStorage.setItem("token",response.data.token);
            Navigate('./dashboard')
        }catch(err){
            console.error(err);
            alert("login failed")

        }finally{
            setLoading(false)
        }
    }
    return (
        <div className='h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-gray-100'>
  <div className="w-96 bg-white rounded-xl shadow-lg p-6 transform transition-all duration-300 hover:shadow-xl">
    <h1 className='text-center text-4xl mb-6 text-blue-600 font-bold tracking-tight'>
      LOGIN
    </h1>
    
    <div className="space-y-4">
      <div>
        <input 
          className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-gray-400'
          placeholder='Username'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        /> 
      </div>
      
      <div>
        <input 
          type="password"
          className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-gray-400'
          placeholder='Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        /> 
      </div>
      
      <button 
        onClick={handlelogin} 
        disabled={loading}
        className={`w-full py-3 rounded-lg font-semibold text-white transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]
          ${loading 
            ? 'bg-blue-400 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
          }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Logging in...
          </span>
        ) : (
          'Sign In'
        )}
      </button>
    </div>
    
    {/* Optional: Add a footer with additional links */}
    <div className="mt-6 text-center text-sm text-gray-600">
      <a href="#" className="hover:text-blue-600 transition-colors">Forgot password?</a>
      <span className="mx-2">•</span>
      <a href="#" className="hover:text-blue-600 transition-colors">Create account</a>
    </div>
  </div>
</div>
    ) 
}
