import { Strategy } from "passport-google-oauth20";
import passport from "passport";
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config({ path: "./config/config.env" });

passport.use(
  new Strategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      const newUser = {
        googleId: profile.id,
        displayName: profile.displayName,
        firstName: profile.name.givenName,
        lastName: profile.name.familyName,
        image: profile.photos[0].value,
      };
      
      try {
        let user = await User.findOne({ googleId: profile.id });
        if (user) {
          return done(null, user);
        } else {
          user = await User.create(newUser);
          return done(null, user);
        }
      } catch (err) {
        console.error(err);
        return done(err, null);
      }
    
      // const existingUser = await User.findOne({googleId: profile.id});
      // if (existingUser) {
      //     return done(null, existingUser);
      // }
      // const user = await User.create({
      //     googleId: profile.id,
      //     displayName: profile.displayName,
      //     firstName: profile.name.givenName,
      //     lastName: profile.name.familyName,
      //     image: profile.photos[0].value,
      // });
      // done(null, user);
      // console.log(profile);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  User.findById(id)
    .then(user => done(null, user))
    .catch(err => done(err, null));
});