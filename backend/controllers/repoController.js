const mongoose =require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");
async function createRepository(req,res){
    const {owner,name,issues,content,description,visibility}=req.body;
    try{
        if(!name){
            return res.status(400).json({error:"Repository name is required"});
        }
        if(!mongoose.Types.ObjectId.isValid(owner)){
           return res.status(400).json({error:"Invalid User Id"});
        }
        const newRepository = new Repository({
            name,description,visibility,owner,content,issues,
        }
    )
    const result = await newRepository.save();
    res.status(201).json({
        message:"Repository created",
        repositoryID:result._id,
    })
}catch(err){
        console.error("Error during repository creation:",err.message);
        res.status(500).send("Server Error");
    }
}
async function getAllRepository(req,res){
    try{
        const repositories = await Repository.find({}).populate("owner").populate("issues");
        res.json(repositories)
    }
   catch(err){
        console.error("Error during fetching repositories :",err.message);
        res.status(500).send("Server Error");
    }
}
async function fetchRepositoryById(req,res){
    const repoID=req.params.id;
    try{
        const repository= await Repository.findById({
            _id:repoID,
        }).populate("owner").populate("issues");
        
          if(!repository){
            return res.status(404).json({message:"repository not found"});
        }  
        
        res.json(repository);
    }
    catch(err){
        console.error("Error during fetching repository :",err.message);
        res.status(500).send("Server Error");
    }
}
async function fetchRepositoryByName(req,res){
    const repoName=req.params.name;
    try{
        const repository=await Repository.findOne({
           name:repoName,
        }).populate("owner").populate("issues");
        
          if(!repository){
            return res.status(404).json({message:"repository not found"});
        }  
        
        res.json(repository);
    }
    catch(err){
        console.error("Error during fetching repository :",err.message);
        res.status(500).send("Server Error");
    }
}
async function fetchRepositoryForCurrentUser(req,res){
    const userId=req.params.userID;
    try{
        const repositories = await Repository.find({owner:userId});
        if(!repositories||repositories.length==0){
            return res.status(404).json({error:"User Repositories not found!"});
        }
        res.json({message:"Repositories found!",repositories});
    }catch(err){
        console.error("Error during fetching repository :",err.message);
        res.status(500).send("Server Error");
    }
}
async function updateRepositoryById(req,res){
    const {id}=req.params;
    const {content,description}=req.body;
    try{
        const repository = await Repository.findById(id);
        
          if(!repository){
            return res.status(404).json({message:"repository not found"});
        }  
        if (content !== undefined) {
            repository.content.push(content);
        }

        if (description !== undefined) {
            repository.description = description;
        }
        const updatedRepository = await repository.save();
        res.json({
            message:"repository updated succesfully!",repository:updatedRepository,
        })
    }catch(err){
        console.error("Error during updating repository :",err.message);
        res.status(500).send("Server Error");
    }
}
async function deleteRepositoryById(req,res){
     const {id}=req.params;
     try{
        const repository = await Repository.findByIdAndDelete(id);
        if(!repository){
            return res.status(404).json({message:"Repository not found"});
        }
        res.json({message:"Repository deleted succesfully"});

     }
     catch(err){
        console.error("Error during deleting repository :",err.message);
        res.status(500).send("Server Error");
    }
}
async function toggleVisibilityById(req,res){
    const {id}=req.params;
   
    try{
        const repository = await Repository.findById(id);
        
          if(!repository){
            return res.status(404).json({message:"repository not found"});
        }  
        repository.visibility=!visibility;
        const updatedRepository = await repository.save();
        res.json({
            message:"Repository visibility toggled succesfully!",repository:updatedRepository,
        })
    }catch(err){
        console.error("Error during toggling visibility :",err.message);
        res.status(500).send("Server Error");
    }
}
module.exports = {
    createRepository,toggleVisibilityById,fetchRepositoryForCurrentUser,updateRepositoryById,deleteRepositoryById,
    fetchRepositoryByName,fetchRepositoryById,getAllRepository
}