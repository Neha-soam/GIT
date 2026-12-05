const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const uri = process.env.MONGODB_URI;
const {MongoClient, ReturnDocument}=require("mongodb");
const dotenv = require("dotenv");
var ObjectId=require('mongodb').ObjectId;
dotenv.config();
let client;
async function connectClient() {
    if (!client) {
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error("MONGODB_URI is missing");
        }

        client = new MongoClient(uri, {
            autoSelectFamily: false,
            serverSelectionTimeoutMS: 10000
        });

        await client.connect();
        console.log("MongoDB connected");
    }
}

async function getAllUsers(req,res){
    try{
        await connectClient();
        const db = client.db("GitSphere");
        const usersCollection = db.collection("users");
        const users = await usersCollection.find({}).toArray();
        res.json(users);
    }catch{
        console.error("Error during fetching:",err.message);
        res.status(500).send("Server Error");
    }
}
async function signUp(req,res){
    const {username,password,email}=req.body;
    try{
        await connectClient();
        const db = client.db("GitSphere");
        const usersCollection = db.collection("users");
        const user = await usersCollection.findOne({username});
        if(user){
            return res.status(400).json({message:"User already exists"});
        }
        const salt=await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);
        const newUser = {
            username,
            password:hashedPassword,
            email,
            repositories:[],
            followedUsers:[],
            startRepo:[]
        }
        const result = await usersCollection.insertOne(newUser);
        const token = jwt.sign({id:result.insertedId},process.env.JWT_SECRET_KEY,{expiresIn:"120h"});
        res.json({token,userId:result.insertedId});
    }catch(err){
        console.error("Error during signUp:",err.message);
        res.status(500).send("Server Error");
    }
    
}
async function login(req,res){
   const {email,password}=req.body;
   try{
    await connectClient();
    const db = client.db("GitSphere");
    const usersCollection = db.collection("users");
    const user = await usersCollection.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid credentials!"});
        }
        const isMatch = await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(400).message({message:"Invalid credentials!"});
        }
        const token = jwt.sign({id:user._id},process.env.JWT_SECRET_KEY,{expiresIn:"1h"});
        res.json({token,userId:user._id});

   }catch(err){
    console.error("Error during login:",err.message);
    res.status(500).send("Server Error");
   }
   
}
async function  getUserProfile(req,res){
    const currentID=req.params.id;
    try{
        const db = client.db("GitSphere");
        const usersCollection = db.collection("users");
        const user = await usersCollection.findOne({
            _id:new ObjectId(currentID),
        })
        if(!user){
            return res.status(404).json({message:"User not found"});
        }
        res.send(user);
    }catch(err){
    console.error("Error during login:",err.message);
    res.status(500).send("Server Error");
   }
}
async function updateUserProfile(req, res) {
    const currentID = req.params.id;
    const { email, password } = req.body;

    try {
        await connectClient();

        const db = client.db("GitSphere");
        const usersCollection = db.collection("users");

        const updateFields = {};

        if (email) {
            updateFields.email = email;
        }

        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateFields.password = await bcrypt.hash(password, salt);
        }

        const result = await usersCollection.findOneAndUpdate(
            { _id: new ObjectId(currentID) },
            { $set: updateFields },
            { returnDocument: "after" }
        );

        const updatedUser = result.value ?? result;

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const { password: _, ...safeUser } = updatedUser;

        return res.status(200).json({
            message: "Profile updated",
            user: safeUser
        });

    } catch (err) {
        console.error("Error during updating:", err.message);
        return res.status(500).json({ message: "Server Error" });
    }
}
async function  deleteUserProfile(req,res){
   const currentID=req.params.id;
   try{
    await connectClient();
    const db = client.db("GitSphere");
    const usersCollection = db.collection("users");
    const result = await usersCollection.deleteOne({
        
            _id:new ObjectId(currentID),
        
    },)
    if(result.deleteCount==0){
        return res.status(404).json({message:"User not found"});
    }
    res.send("Profile deleted");
   }
   catch(err){
    console.error("Error during deleting:",err.message);
    res.status(500).send("Server Error");
   }
    
}
module.exports={
    getAllUsers,signUp,login,getUserProfile,updateUserProfile,deleteUserProfile
}