import Notification from "../models/notification.model.js";
export const getNotification = async(req , res)=>{
try {
  const userId = req.user._id;
  const notification = await Notification.find({to : userId})
  .populate({
    path:"from",
    Select:"username profileimg"
  })

  await Notification.updateMany({to :userId},{read : true})
  res.status(200).json(notification)
  
} catch (error) {
  console.log(`error in getNotification controller ${error}`);
  res.status(400).json({error : "internal server error"})
}
}

export const deleteNotification = async(req , res)=>{
try {
  const userId = req.user._id;
  await Notification.deleteMany({to : userId});

  res.status(200).json({message : "notification deleted sucessfully"})
  
} catch (error) {
  console.log(`error in deleteNotification controller ${error}`);
  res.status(400).json({error : "internal server error"})
}
}