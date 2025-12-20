import { SignedIn, SignedOut, SignIn, SignInButton, SignOutButton, UserButton } from '@clerk/clerk-react'
import './App.css'

/**
 * Render the application's top-level UI with Clerk authentication controls.
 *
 * Displays a heading, a modal "Login" button when the user is signed out,
 * a sign-out button when the user is signed in, and a persistent user menu button.
 * @returns {JSX.Element} The root React element for the app's UI.
 */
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