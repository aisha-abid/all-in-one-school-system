// import Salary from "../models/Salary.js";
// // Create monthly salray
// export const createSalary=async(req,res)=>{
//     try{
//         const{staffId,staffName,month,year,baseSalary,
//             deductions=0,
//             bonus=0
//         }=req.body;
//         const netSalary=baseSalary-deductions+bonus;
//         const record=await Salary.create({
//             staffId,
//             staffName,
//             month,
//             year,
//             baseSalary,
//             deductions,
//             bonus,
//             netSalary
//         });
//         res.status(201).json(record);
//     }catch(err){
//         res.status(500).json({message:err.message});
//     }
// };

// // Get Salaries month/year filter
// export const getSalaries=async(req,res)=>{
//     try{
//         const {month,year}=req.query;
//         const data=await Salary.find({month,year:Number(year)}).sort({createdAt:-1});
//         res.json(data);
//     }catch(err){
//         res.status(500).json({message:err.message})
//     }
// };
// // Update status Update
// export const updateSalaryStatus=async(req,res)=>{
//     try{
//         const {id}=req.params;
//         const updated=await Salary.findByIdAndUpdate(
//             id,
//             {
//                 status:"Paid",
//                 paymentDate:new Date()
//             },
//             {new:true}
//         );
//         res.json(updated)
//     }catch(err){
//         res.status(500).json({message:err.message});
//     }
// }
// export const markSalaryPaid=async(req,res)=>{
//   try{
//    const {id}=req.params;
//    const updated=await Salary.findByIdAndUpdate(
//     id,
//     {
//         status:"Paid",
//         paymentDate:new Date()
//     },
//     {new:true}
//    );
//    if(!updated){
//     return res.status(404).json({message:"Salary Recornd not found"})
//    }
//    res.json(updated);
//   }catch(err){
//    res.status(500).json({message:err.message})
//   }
// }
import Salary from "../models/Salary.js";
import { createAutoTransaction } from "./TransactionController.js"
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

// Create monthly salary
export const createSalary = async (req, res) => {
    try {
        const { staffId, staffName, month, year, baseSalary, deductions = 0, bonus = 0 } = req.body;
        const ownerId = getOwnerId(req.user);
        const netSalary = Number(baseSalary || 0) - Number(deductions || 0) + Number(bonus || 0);

        // Upsert by staff+month+year so yearly salary set always updates existing month too.
        const existing = await Salary.findOne({
            ownerId,
            staffId,
            month,
            year: Number(year),
        });

        let record;
        if (existing) {
            existing.staffName = staffName;
            existing.baseSalary = Number(baseSalary || 0);
            existing.deductions = Number(deductions || 0);
            existing.bonus = Number(bonus || 0);
            existing.netSalary = netSalary;
            record = await existing.save();
        } else {
            record = await Salary.create({
                ownerId,
                staffId,
                staffName,
                month,
                year: Number(year),
                baseSalary: Number(baseSalary || 0),
                deductions: Number(deductions || 0),
                bonus: Number(bonus || 0),
                netSalary
            });
        }

        res.status(201).json(record);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Salaries month/year filter
export const getSalaries = async (req, res) => {
    try {
        const { month, year } = req.query;
        const filter = buildOwnerFilter(req.user, { year: Number(year) });
        if (month) {
            filter.month = month;
        }
        const data = await Salary.find(filter).sort({ createdAt: -1 });
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
};

// Update status
export const updateSalaryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { baseSalary, deductions, bonus, status } = req.body;

        const nextStatus =
          status === "Paid" || status === "Unpaid" ? status : undefined;

        const updateDoc = {};
        if (baseSalary !== undefined) updateDoc.baseSalary = Number(baseSalary) || 0;
        if (deductions !== undefined) updateDoc.deductions = Number(deductions) || 0;
        if (bonus !== undefined) updateDoc.bonus = Number(bonus) || 0;
        if (nextStatus) {
          updateDoc.status = nextStatus;
          updateDoc.paymentDate = nextStatus === "Paid" ? new Date() : null;
        }
        if (
          updateDoc.baseSalary !== undefined ||
          updateDoc.deductions !== undefined ||
          updateDoc.bonus !== undefined
        ) {
          const b = updateDoc.baseSalary !== undefined ? updateDoc.baseSalary : undefined;
          const d = updateDoc.deductions !== undefined ? updateDoc.deductions : undefined;
          const bo = updateDoc.bonus !== undefined ? updateDoc.bonus : undefined;
          const current = await Salary.findOne(buildOwnerFilter(req.user, { _id: id })).select("baseSalary deductions bonus");
          if (!current) {
            return res.status(404).json({ message: "Salary record not found" });
          }
          updateDoc.netSalary =
            Number(b !== undefined ? b : current.baseSalary || 0) -
            Number(d !== undefined ? d : current.deductions || 0) +
            Number(bo !== undefined ? bo : current.bonus || 0);
        }

        const updated = await Salary.findOneAndUpdate(buildOwnerFilter(req.user, { _id: id }), updateDoc, { new: true });

        if (!updated) {
            return res.status(404).json({ message: "Salary record not found" });
        }

        if (updated.status === "Paid") {
            await createAutoTransaction({
                type:           "expense",
                category:       "salary",
                amount:         updated.netSalary,
                description:    `Salary - ${updated.staffName} - ${updated.month}/${updated.year}`,
                referenceId:    updated._id,
                referenceModel: "Salary",
                createdBy:      req.user?._id,
                ownerId:        updated.ownerId,
                date:           updated.paymentDate || new Date(),
            })
        }
        res.json(updated)
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

// Mark Salary Paid — ✅ auto transaction add kiya
export const markSalaryPaid = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await Salary.findOneAndUpdate(
            buildOwnerFilter(req.user, { _id: id }),
            { status: "Paid", paymentDate: new Date() },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Salary record not found" })
        }

        // ✅ CashBook mein auto entry
        await createAutoTransaction({
            type:           "expense",
            category:       "salary",
            amount:         updated.netSalary,
            description:    `Salary - ${updated.staffName} - ${updated.month}/${updated.year}`,
            referenceId:    updated._id,
            referenceModel: "Salary",
            createdBy:      req.user?._id,
            ownerId:        updated.ownerId,
            date:           new Date(),
        })

        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}
