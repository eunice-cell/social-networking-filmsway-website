
// Import the required modules
import express from 'express';
import expressSession from 'express-session';
import {MongoClient} from 'mongodb'; 
import bcrypt from 'bcryptjs';   
import dotenv from 'dotenv';
// Create the Express application
const app = express();

dotenv.config();

const client = new MongoClient(process.env.MONGODB_URI);

let users;

 async function startServer() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db('Filmsway');
        users = db.collection('users');
    }

    catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }
}
// Allow the server to read JSON data
app.use(express.json());

// Configure session management
app.use(
    expressSession({
        secret: 'filmsway secret',
        cookie: { maxAge: 60000 },
        resave: false,
        saveUninitialized:false
    })
);

app.use(express.static('public'));
// STORE SESSION DATA
//app.post('/M01100679', (request, response) => {
 //   const userData = request.body;

 //   request.session.userData = userData;

//    response.send({
//        datareceived: true,
  //      userData: userData
 //   });
//});

// RETRIEVE SESSION DATA
//app.get('/M01100679', (request, response) => {
  //  if ('userData' in request.session) {
    //    response.send({
    //        userData: request.session.userData
      //  });
  //  } else {
   //     response.send({
        //    userData: false
   //     });
   // }
//});


//  REGISTER USER
app.post('/M01100679/users', async(request, response) => {
   try {
    const { username, email, password } = request.body;

    //check that all fields are provided
    if (!username || !email || !password) {
        return response.send({
            error: true,
            message: 'All fields are required.'
        });
        
    }

    const normalEmail = email.trim().toLowerCase();
    //check if user already exists
    const existingUser = await users.findOne({
         email:normalEmail 
        });
    if (existingUser) {
        return response.send({
            error: true,
            message: 'User already exists.'
        });
    }
         
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = {
        username: username.trim(),
        email: normalEmail,
        password: hashedPassword,
        createdAt: new Date()
};
//save user in mgbdb
    await users.insertOne(newUser);

    response.send({
        registration: true,
        email: normalEmail
    });
} catch (error) {
    console.error('Error registering user:', error);
    response.status(500).send({
        error: true,
        message: 'Error registering user.'
    });
}
});
//LOGIN
app.post('/M01100679/login', async (request, response) => {
    try {
        const { email, password } = request.body;

        if (!email || !password) {
            return response.send({
                login: false,
                message: 'All fields are required.'
            });
        }
        //find user in mgndb
        const normalEmail = email.trim().toLowerCase();

        const user = await users.findOne({ 
            email: normalEmail 
        });

        //check if user exists
        if (!user) {
            return response.send({
                login: false,
                message: 'user not found.'
            });
        }
        //compare password with the stored hash 

        const passwordMatch = await bcrypt.compare(
            password, 
            user.password);
            if (!passwordMatch) {
                return response.send({
                    login: false,
                    message: ' password incorrect.'
                });
            }
            //login session
            request.session.email = user.email;
            request.session.username = user.username;

            response.send({
                login: true,
                message: 'Login successful.',
            });
        } catch (error) {
            console.error('Error during login:', error);
            
            response.status(500).send({
                login: false,
                message: 'Error during login.'
            });
        }
    });
//logout 

app.delete('/M01100679/login', (request, response) => {
    request.session.destroy((error) => {
        
        if(error) {
            response.send({
                logout: false,
                message: 'Could not log out.'
        });
            return;
        }
        response.send({
            logout: true,
            message: 'Logged out successfully.'
        });
    });

});
// Start the server
 startServer().then(() => {
    app.listen(8080, () => {
        console.log('filmsway server running on port 8080');
    });
});