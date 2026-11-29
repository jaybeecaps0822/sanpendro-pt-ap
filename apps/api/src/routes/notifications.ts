import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/error';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { httpError } from '../lib/http';
export const notificationsRouter=Router();notificationsRouter.use(requireAuth);
notificationsRouter.get('/',asyncHandler(async(req:AuthedRequest,res)=>{const rows=await prisma.notification.findMany({where:{userId:req.user!.id},orderBy:{createdAt:'desc'},take:100});res.json(rows)}));
notificationsRouter.patch('/:id/read',asyncHandler(async(req:AuthedRequest,res)=>{const n=await prisma.notification.findUnique({where:{id:req.params.id}});if(!n)throw httpError(404,'Notification not found');if(n.userId!==req.user!.id)throw httpError(403,'Not your notification');res.json(await prisma.notification.update({where:{id:n.id},data:{readAt:new Date()}}))}));
notificationsRouter.patch('/read-all',asyncHandler(async(req:AuthedRequest,res)=>{const result=await prisma.notification.updateMany({where:{userId:req.user!.id,readAt:null},data:{readAt:new Date()}});res.json({count:result.count})}));
