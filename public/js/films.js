const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

//get the message 
const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");
//switch login form to registration form

showRegister.addEventListener("click", function(event) {
    event.preventDefault();

    loginSection.hidden = true;
    registerSection.hidden = false;

});

//switch to login form to reg form
showLogin.addEventListener("click", function(event) {
    event.preventDefault(); 

    registerSection.hidden = true;
    loginSection.hidden = false;
});
//login form 
document.getElementById("loginForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch('/M01100679/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (result.login) {
            loginMessage.textContent = "Login successful!";
        } else {
            loginMessage.textContent = result.message;
        }
    } catch (error) {
        loginMessage.textContent = "cannot connect to server. ";
        console.log(error);
    }
});
// reg form
document.getElementById("registerForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    
    const username = document.getElementById("registerUsername").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if(password !== confirmPassword) {
        registerMessage.textContent = "passwords do not match.";
        return;
}
    
    try {
        const response = await fetch('/M01100679/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (result.registration) {
            registerMessage.textContent = "Registration successful! now log in.";
        } else {
            registerMessage.textContent = result.message ;
        }
    } catch (error) {
        registerMessage.textContent = "cannot connect to server. ";
        console.log(error);
        
    }   
});