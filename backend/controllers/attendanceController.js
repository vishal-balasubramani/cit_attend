// controllers/attendanceController.js
const pool = require('../config/db');

// 1. Sync Data (Advisor -> Server)
const syncAttendance = async (req, res) => {
  try {
    const { records } = req.body;

    // Basic validation
    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ error: 'Invalid data format. "records" must be an array.' });
    }

    if (records.length === 0) {
      return res.json({ success: true, processed: 0, message: 'No records to sync.' });
    }

    console.log(`📥 Receiving ${records.length} records...`);

    const processedIds = [];

    // Process each record
    for (const record of records) {
      const {
        id,
        student_id,
        section_id,
        date,
        slot,
        status,
        od_status,
        time,
        source,
        created_at
      } = record;

      // Upsert Query: Insert if new, Update if exists (based on 'id')
      const query = `
        INSERT INTO attendance_records
        (id, student_id, section_id, date, slot, status, od_status, time, source, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (id) DO UPDATE SET
          status = EXCLUDED.status,
          od_status = EXCLUDED.od_status,
          time = EXCLUDED.time,
          source = EXCLUDED.source,
          created_at = EXCLUDED.created_at
      `;

      const values = [
        id, student_id, section_id, date, slot, status,
        od_status || 'Normal', time, source, created_at
      ];

      await pool.query(query, values);
      processedIds.push(id);
    }

    console.log(`✅ Successfully synced ${processedIds.length} records.`);

    // Return success and the IDs that were saved (so mobile app can mark them as synced)
    res.json({
      success: true,
      processed: processedIds.length,
      syncedIds: processedIds
    });

  } catch (error) {
    console.error('❌ Sync Error:', error);
    res.status(500).json({ error: 'Server error during sync', details: error.message });
  }
};

// 2. Get Report (Coordinator -> Server) - Optional utility
const getReport = async (req, res) => {
  try {
    const { section, date } = req.params;

    // Fetch records for a specific section and date
    const result = await pool.query(`
      SELECT * FROM attendance_records
      WHERE section_id = $1 AND date = $2
      ORDER BY student_id ASC
    `, [section, date]);

    res.json({
      count: result.rowCount,
      records: result.rows
    });

  } catch (error) {
    console.error('❌ Report Error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { syncAttendance, getReport };
