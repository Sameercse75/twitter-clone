import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import bcrypt from "bcryptjs";
import cloudinary from 'cloudinary'

export const getProfile =async(req,res)=>{
  try {
    const {username} = req.params;
    const user = await User.findOne({username});
    if(!user){
      return res.status(400).json({error :"internal server error"})
    }

    res.status(200).json(user)
  } catch (error) {
    console.log(`error in profile controller ${error}`);
    res.status(500).json({error : "internal server errror"})
  }
}

export const followUnfollowUser=async(req,res)=>{
  try {
    const {id} = req.params;
    const userToModify = await User.findById({_id:id})
    const currentUser = await User.findById({_id : req.user._id})

    if(id === req.user._id){
      return res.status(400).json({error :"you can't follow/unfollow youself"})
    }

    if(!userToModify || !currentUser){
      return res.status(404).json({error:"user not found"})
    }

    const isFollowing = currentUser.following.includes(id);

    if(isFollowing){
    //  unfollow
    await User.findByIdAndUpdate({_id:id},{$pull:{followers:req.user._id}})
    await User.findByIdAndUpdate({_id : req.user._id},{$pull:{following : id}})
    res.status(200).json({message : "unfollowed successfully"})
    }

    else{
    // follow
    await User.findByIdAndUpdate({_id:id},{$push:{followers:req.user._id}})
    await User.findByIdAndUpdate({_id:req.user._id},{$push:{following:id}})

    const newNotifiction = new Notification({
      type:"follow",
      from:req.user._id,
      to:userToModify._id,
    })
    await newNotifiction.save()
    res.status(200).json({message : "followed successfully"})
    }  

  } catch (error) {
    console.log(`error in follow controller ${error}`);
    res.status(500).json({error : "internal server error"})
  }
}

export const suggestUnsuggest= async(req,res)=>{
 try {
  const userId = req.user._id
  const userFollowedByme = await User.findById({_id:userId}).select("-password")
  const users  = await User.aggregate([
    {
      $match :{
        _id:{$ne : userId}
      }
    },{
      $sample:{
        size:10
      }
    }
  ])

  const filteredUser = users.filter((user)=>!userFollowedByme.following.includes(user._id))
  const suggestedUsers = filteredUser.slice(0,4)
  suggestedUsers.forEach((user)=>(user.password = null))
  res.status(200).json(suggestedUsers);
   
 } catch (error) {
    console.log(`error in suggestUnsuggest controller ${error}`);
    res.status(500).json({error : "internal server error"})
 }
}

export const updateUser =async(req,res)=>{
  try {
    const userId = req.user._id;
    const {username , fullName , email , currentPassword , newPassword , bio , Link} = req.body;

    let{profileImg , coverImg} = req.body;
    let user = await User.findById({_id :userId})
    if(!user){
      return res.status(404).json({error : "user not found"})
    }
    if((!newPassword && currentPassword) || (!currentPassword && newPassword)){
      return res.status(400).json({error : "please provide new password and currentpassword"})
    }
    if(newPassword && currentPassword){
      const isMatch = await bcrypt.compare(currentPassword , user.password)
      if(!isMatch){
        return res.status(400).json({error :"current password is incorrect"})
      }
      if(newPassword.length <6){
        return res.status(400).json({error :"password must atleast 6 characters"})
      }
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword , salt)
    }

    // if(profileImg){
    //   if(user.profileImg){
    //     await cloudinary.uploader.destroy(user.profileImg.split('/').pop().split('.')[0])
    //   }
    //   const uploadedResponse = await cloudinary.uploader.upload(profileImg)
    //   profileImg = uploadedResponse.secure_key
    // }

    // if(coverImg){
    //    if(user.coverImg){
    //     await cloudinary.uploader.destroy(user.coverImg.split('/').pop().split('.')[0])
    //   }
    //   const uploadedResponse = await cloudinary.uploader.upload(coverImg)
    //   coverImg = uploadedResponse.secure_key
    // }
   
    user.fullName = fullName || user.fullName;
    user.email = email || user.email;
    user.username = username || user.username;
    user.bio = bio || user.bio;
    user.Link = Link || user.Link;
    user.profileImg = profileImg || user.profileImg;
    user.coverImg = coverImg || user.coverImg;

    user = await user.save()
    user.password = null
    return res.status(200).json(user)

    
  } catch (error) {
    console.log(`error in updateuser controller ${error}`);
    res.status(500).json({error : "internal server error"})
  }
}