import bcrypt from 'bcrypt';
import { createNewUser } from '../models/users.js';
import { authenticateUser } from '../models/users.js';
import { getAllRegisteredUsers } from '../models/users.js';
import { getAllVolunteersProjectsByUserId } from '../models/volunteers.js';

const showUserRegistrationForm = async(req, res) => {
res.render('register', { title: 'Register' });
};


const processUserRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user in the database
        const userId = await createNewUser(name, email, passwordHash);

        // Redirect to the home page after successful registration
        req.flash('success', 'Registration successful!, please log in.');
        res.redirect('/');
    } catch (error) {
        console.error('Error registering user:', error);
        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }        
};

const showLoginForm = async (req, res) => {
    res.render('login', {title: 'Login' });

};

const processLoginForm = async(req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);
        if(user) {
            // Store user info in session
            req.session.user = user;
            req.flash = ('success', 'Log in Successful!.');

            if(res.locals.NODE_ENV === 'development') {
                console.log('User logged in', user);
            }

            res.redirect('/dashboard');
        } else {
            req.flash('error', 'Invalid email or password.');
            res.redirect('/login');
        }
    }catch (error) {
        console.error('error', 'Error during login:', error);
        req.flash('error', 'An error occurred during login. Please try again.');
        res.redirect('/login');
    }
};

const processLogout = async(req, res) => {
    if (req.session.user) {
        delete req.session.user;
    }
    
    req.flash('success', 'Logout successful');
    res.redirect('/login');
};

const requireLogin = (req, res, next) => {
    if(!req.session.user) {
        req.flash('error', 'You must be logged in to access this page.');
        return res.redirect('/login');
    }
    next();
};

const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access this page.');
            return res.redirect('/login');
        }

        const userRole = req.session.user.role_name;

        if(userRole !== role) {
            req.flash('error','You do not have permission to access this page.');
            return res.redirect('/dashboard');
        }

        next();

    };
  
};

const showDashboard = async(req, res) => {
    try {
    const user = req.session.user;
    const listProjectsUserHasVolunteered = await getAllVolunteersProjectsByUserId(user.user_id);

    res.render('dashboard', {
        title: 'Dashboard',
        name: user.name,
        email: user.email,
        listProjectsUserHasVolunteered
    });
} catch (error) {
    console.error(error);
    res.status(500).send('Server Error');
}

};

const showUsersRegisteredPage = async (req, res, next) => {
    try {
        const usersList = await getAllRegisteredUsers();
        res.render('users', {
            title: 'Registered Users',
            usersList

        });
    } catch (err) {
        next(err);
    }
};


export { showUserRegistrationForm, processUserRegistrationForm, showLoginForm, processLoginForm, processLogout, requireLogin, showDashboard, requireRole, showUsersRegisteredPage };