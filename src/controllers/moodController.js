import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// READ ALL moods for authenticated user
export const getMoods = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const moods = await prisma.mood.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      include: { 
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        } 
      },
    });

    res.status(200).json({
      success: true,
      count: moods.length,
      data: moods,
    });
  } catch (error) {
    next(error);
  }
};

// READ single mood
export const getMood = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const mood = await prisma.mood.findFirst({
      where: { 
        id: Number(id),
        userId 
      },
      include: { 
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        } 
      },
    });

    if (!mood) {
      return res.status(404).json({
        success: false,
        message: "Mood not found",
      });
    }

    res.status(200).json({
      success: true,
      data: mood,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE mood
export const createMood = async (req, res, next) => {
  try {
    const { mood, note, date } = req.body;
    const userId = req.user.userId;

    const newMood = await prisma.mood.create({
      data: {
        mood,
        note,
        date: date ? new Date(date) : new Date(),
        userId,
        image: req.body.image || null,
      },
      include: { 
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        } 
      },
    });

    res.status(201).json({
      success: true,
      message: "Mood created successfully",
      data: newMood,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE mood
export const updateMood = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { mood, note, date } = req.body;
    const userId = req.user.userId;

    // Check if mood belongs to user
    const existingMood = await prisma.mood.findFirst({
      where: { 
        id: Number(id),
        userId 
      },
    });

    if (!existingMood) {
      return res.status(404).json({
        success: false,
        message: "Mood not found or you don't have permission to update it",
      });
    }

    // Update mood
    const updated = await prisma.mood.update({
      where: { id: Number(id) },
      data: {
        ...(mood && { mood }),
        ...(note !== undefined && { note }),
        ...(date && { date: new Date(date) }),
      },
      include: { 
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        } 
      },
    });

    res.status(200).json({
      success: true,
      message: "Mood updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE mood
export const deleteMood = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check if mood belongs to user
    const existingMood = await prisma.mood.findFirst({
      where: { 
        id: Number(id),
        userId 
      },
    });

    if (!existingMood) {
      return res.status(404).json({
        success: false,
        message: "Mood not found or you don't have permission to delete it",
      });
    }

    await prisma.mood.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({
      success: true,
      message: "Mood deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get mood statistics
export const getMoodStats = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const moods = await prisma.mood.findMany({
      where: { userId },
      select: { mood: true },
    });

    const stats = moods.reduce((acc, curr) => {
      acc[curr.mood] = (acc[curr.mood] || 0) + 1;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: {
        total: moods.length,
        breakdown: stats,
      },
    });
  } catch (error) {
    next(error);
  }
};