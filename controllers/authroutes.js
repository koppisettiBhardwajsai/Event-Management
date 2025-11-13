const User = require('../models/users');
const bcrypt = require('bcrypt');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const flash = require('connect-flash');

// Passport.js user serialization and deserialization
passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async(id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error);
    }
});

// Passport.js local strategy
passport.use(new LocalStrategy(
    async (username, password, done) => {
      try {
        const user = await User.findOne({ username });
        if (!user) {
          return done(null, false, { message: 'Username or password is incorrect' });
        }
  
        const isPasswordValid = await bcrypt.compare(password, user.password);
  
        if (!isPasswordValid) {
          return done(null, false, { message: 'Username or password is incorrect' });
        }
  
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  ));

  // home page

  const home = async(req, res) => {
    const [message] = req.flash('message');
    const [success] = req.flash('success');
    const [error] = req.flash('error');
    const flashMessage = message || success || '';

    res.render('home', { user: req.user, message: flashMessage, errorMessage: error || '' });
  }

//login page

const login_page = async(req, res) => {
    const message = req.flash('message')[0];
    const errorMessage = req.flash('error')[0];
    res.render('login', { message, errorMessage });
}

// register page

const register_page = async(req, res) => {
    const message = req.flash('message')[0];
    const errorMessage = req.flash('error')[0];
    res.render('register', { message, errorMessage });
}

// register user

const registerUser = async (req, res) => {
    try {
      if (req.body.password !== req.body.confirmPassword) {
        req.flash('error', 'Passwords do not match');
        return res.redirect('/register');
      }
      const salt =10;
      const hashedPassword = await bcrypt.hash(req.body.password,10);
      const user = new User({
        username: req.body.username,
        password: hashedPassword,
        email: req.body.email,
        phonenumber: req.body.phoneNumber,
      });
  
      const existingUser = await User.findOne({
        $or: [
          { username: req.body.username },
          { email: req.body.email },
          { phonenumber: req.body.phoneNumber }
        ]
      }).exec();
  
      if (existingUser) {
        console.log("User already exists");
        req.flash('error', 'User already exists');
        return res.redirect('/register');
      }
  
      await user.save();
      req.flash('message', 'Registered successfully');
      res.redirect('/login');
    } catch (error) {
      req.flash('error', 'An error occurred during registration');
      res.redirect('/register');
    }
  };

  // login user
  const loginUser = (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        req.flash('error', info?.message || 'Incorrect username or password');
        return res.redirect('/login');
      }

      req.logIn(user, (loginErr) => {
        if (loginErr) {
          return next(loginErr);
        }

        req.flash('message', 'Login successful');
        return res.redirect('/');
      });
    })(req, res, next);
  };
  
  // user logout
  const logoutUser = (req, res, next) => {
    req.logout((err) => {
      if (err) {
        return next(err);
      }
      res.redirect('/');
    });
  };
  
  // render user profile
  const renderUserProfile = (req, res) => {
    try {
      res.render('profile', { user: req?.user });
    } catch (error) {
      console.log(error);
    }
  };

  const localStrategyFunction = async (username, password, done) => {
    try {
      const user = await User.findOne({ username });
      if (!user) {
        return done(null, false, { message: 'Username or password is incorrect' });
      }
  
      const isPasswordValid = await bcrypt.compare(password, user.password);
  
      if (!isPasswordValid) {
        return done(null, false, { message: 'Username or password is incorrect' });
      }
  
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  };
  
 
  


  module.exports = {
    home,
    login_page,
    register_page,
    registerUser,
    loginUser,
    logoutUser,
    renderUserProfile,  
    localStrategyFunction
  };