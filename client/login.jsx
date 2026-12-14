const helper = require('./helper.js');
const React = require('react');
const {createRoot} = require('react-dom/client');

//Sends a request to login after both the username and password are filled out
const handleLogin = (e) =>{
    e.preventDefault();
    helper.hideError();

    const username = e.target.querySelector('#user').value;
    const pass = e.target.querySelector('#pass').value;

    if(!username || !pass) {
        helper.handleError('Username or password is empty!');
        return false;
    }

    helper.sendPost(e.target.action, {username, pass});
    return false;
}

//Sends a request to signup after both the username and password are filled out
const handleSignup = (e) =>{
    e.preventDefault();
    helper.hideError();

    const username = e.target.querySelector('#user').value;
    const pass = e.target.querySelector('#pass').value;
    const pass2 = e.target.querySelector('#pass2').value;

    if(!username || !pass || !pass2) {
        helper.handleError('All fields are required');
        return false;
    }

    helper.sendPost(e.target.action, {username, pass, pass2});
    return false;
}

//Login form
const LoginWindow = () => {
    return (
        <form id="loginForm"
            name="loginForm"
            onSubmit={handleLogin}
            action="/login"
            method="POST"
            className="mainForm"
        >
            <p className="formHint">Sign in to view your library.</p>
            <label htmlFor="user">Username: </label>
            <input id="user" type="text" name="username" placeholder="username" />
            <label htmlFor="pass">Password</label>
            <input id="pass" type="password" name="pass" placeholder="password" />
            <input className="formSubmit" type="submit" value="Sign in" />
        </form>    
    );
};

//Signup form
const SignupWindow = () => {
    return (
        <form id="signupForm"
            name="signupForm"
            onSubmit={handleSignup}
            action="/signup"
            method="POST"
            className="mainForm"
        >
            <h2>Create your account</h2>
            <p className="formHint">Free accounts can store up to 10 games.</p>
            <label htmlFor="user">Username: </label>
            <input id="user" type="text" name="username" placeholder="username" />
            <label htmlFor="pass">Password: </label>
            <input id="pass" type="password" name="pass" placeholder="password" />
            <label htmlFor="pass2">Retype password</label>
            <input id="pass2" type="password" name="pass2" placeholder="retype password" />
            <input className="formSubmit" type="submit" value="Sign up" />
        </form>    
    );
};

const setActiveTab = (activeButton, inactiveButton) => {
    activeButton.classList.add('active');
    inactiveButton.classList.remove('active');
};

//Makes login and signup links after the page loads
const init = () => {
    const loginButton = document.getElementById('loginButton');
    const signupButton = document.getElementById('signupButton');

    const root = createRoot(document.getElementById('content'));

    loginButton.addEventListener('click', (e) => {
        e.preventDefault();
        helper.hideError();
        setActiveTab(loginButton, signupButton);
        root.render( <LoginWindow /> );
        return false;
    });

    signupButton.addEventListener('click', (e) => {
        e.preventDefault();
        helper.hideError();
        setActiveTab(loginButton, signupButton);
        root.render( <SignupWindow /> );
        return false;
    });

    root.render ( <LoginWindow />);
};

window.onload = init;