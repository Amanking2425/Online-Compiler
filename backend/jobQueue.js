const Queue = require("bull");
const Job = require("./models/Job");
const { executeCpp } = require("./executeCpp");
const { executePython } = require("./executePython");

const jobQueue = new Queue("job-queue");

const WORKERS = 5;



jobQueue.process(WORKERS, async ({ data }) => {
    console.log("Processing job:", data.id);
    try {
        const job = await Job.findById(data.id);
        if (!job) {
            throw Error("Job not found");
        }

        job.startedAt = new Date();
        job.status = "Running";
        await job.save();

        let output;
        if (job.language === "cpp") {
            output = await executeCpp([job.filepath, job.inputFilePath]);
        } else {
            output = await executePython([job.filepath, job.inputFilePath]);
        }

        job.completedAt = new Date();
        job.status = "Success";
        job.output = output;
        await job.save();
        
        return true;
    } catch (err) {
        console.error("Job processing error:", err);
        if (job) {
            job.completedAt = new Date();
            job.status = "Error";
            job.output = JSON.stringify(err.message || err);
            await job.save();
        }
        throw err;
    }
});


jobQueue.on("failed", (error) => {
    console.log(error.data.id, "failed", error.failedReason);
});

const addJobToQueue = async (jobId) => {
    await jobQueue.add({ id: jobId });
};

module.exports = {
    addJobToQueue,
};
