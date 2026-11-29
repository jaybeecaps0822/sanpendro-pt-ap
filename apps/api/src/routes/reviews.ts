import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/error';
import { requireAuth, requireRole } from '../middleware/auth';
export const reviewsRouter=Router();reviewsRouter.use(requireAuth,requireRole('CLINICAL_INSTRUCTOR'));
reviewsRouter.get('/',asyncHandler(async(req,res)=>{const q=String(req.query.q??'').trim();const notes=await prisma.soapNote.findMany({where:{status:'SUBMITTED_FOR_REVIEW',patient:{assignedCiId:(req as any).user.id,deletedAt:null},...(q?{OR:[{patient:{fullName:{contains:q,mode:'insensitive'}}},{patient:{patientCode:{contains:q,mode:'insensitive'}}}]}:{})},include:{patient:{select:{id:true,patientCode:true,fullName:true,medicalDiagnosis:true}},author:{select:{id:true,firstName:true,lastName:true,cohort:true}},},orderBy:{submittedAt:'asc'}});res.json(notes)}));
