const supabase = require('../config/supabase');
const { AppError } = require('../utils/errors');

class InspectionService {
  // Start inspection
  async startInspection(bookingId, mechanicId) {
    const { data, error } = await supabase
      .from('inspection_requests')
      .update({
        status: 'in-progress',
        inspection_started_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Add inspection item (checklist item)
  async addInspectionItem(bookingId, itemData) {
    const { category, status, comments, image_url } = itemData;

    const { data, error } = await supabase
      .from('inspection_items')
      .insert([
        {
          inspection_request_id: bookingId,
          category,
          status,
          comments,
          image_url,
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Get inspection items
  async getInspectionItems(bookingId) {
    const { data, error } = await supabase
      .from('inspection_items')
      .select('*')
      .eq('inspection_request_id', bookingId);

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }

  // Update inspection item
  async updateInspectionItem(itemId, updateData) {
    const { data, error } = await supabase
      .from('inspection_items')
      .update(updateData)
      .eq('id', itemId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Calculate vehicle health score
  calculateHealthScore(items) {
    if (!items || items.length === 0) return 0;

    const scoreMap = { good: 100, fair: 60, poor: 20 };
    const totalScore = items.reduce((sum, item) => sum + (scoreMap[item.status] || 0), 0);

    return Math.round(totalScore / items.length);
  }

  // Generate inspection report
  async generateReport(bookingId, reportData) {
    const { recommendations, notes, health_score } = reportData;

    // Get all inspection items
    const items = await this.getInspectionItems(bookingId);
    const calculatedScore = this.calculateHealthScore(items);

    const { data, error } = await supabase
      .from('inspection_reports')
      .insert([
        {
          inspection_request_id: bookingId,
          health_score: health_score || calculatedScore,
          recommendations,
          notes,
          items_count: items.length,
          generated_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Get inspection report
  async getReport(bookingId) {
    const { data, error } = await supabase
      .from('inspection_reports')
      .select('*')
      .eq('inspection_request_id', bookingId)
      .maybeSingle();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }

  // Complete inspection
  async completeInspection(bookingId, reportData) {
    // Generate report
    const report = await this.generateReport(bookingId, reportData);

    // Update booking status
    const { data, error } = await supabase
      .from('inspection_requests')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return {
      booking: data[0],
      report,
    };
  }

  // Get inspection details
  async getInspectionDetails(bookingId) {
    const items = await this.getInspectionItems(bookingId);
    const report = await this.getReport(bookingId);

    return {
      items,
      report,
      healthScore: this.calculateHealthScore(items),
    };
  }
}

module.exports = new InspectionService();
