
import { SignedIn, SignedOut, SignIn, SignInButton, SignOutButton, UserButton } from '@clerk/clerk-react'
import './App.css'

function App() {


  return (
    <>
        <h1>Welcome To the App</h1>
          <SignedOut>
              <SignInButton mode='modal'>
                <button>Login</button>
              </SignInButton>
          </SignedOut>

          <SignedIn>
            <SignOutButton/>
          </SignedIn>

        <UserButton/>

    </>
  )
}

export default App
