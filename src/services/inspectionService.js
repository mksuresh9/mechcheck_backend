const supabase = require('../config/supabase');
const { AppError } = require('../utils/errors');

class InspectionService {
  // ==================== INSPECTION ITEM MANAGEMENT ====================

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

  // Add comprehensive inspection item
  async addInspectionItem(bookingId, itemData) {
    const {
      category,
      item_type = 'general',
      status,
      comments,
      severity_level,
      recommended_action,
      parts_needed,
      image_urls = [],
    } = itemData;

    const { data, error } = await supabase
      .from('inspection_items')
      .insert([
        {
          inspection_request_id: bookingId,
          category,
          item_type,
          status,
          comments,
          severity_level,
          recommended_action,
          parts_needed,
          image_urls,
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    // Upload images if provided
    if (image_urls.length > 0 && data[0]) {
      await this.attachImagesToItem(data[0].id, image_urls);
    }

    return data[0];
  }

  // Attach images to inspection item
  async attachImagesToItem(itemId, images) {
    if (!images || images.length === 0) return;

    const imageRecords = images.map((img) => ({
      inspection_item_id: itemId,
      image_url: img.url || img,
      image_type: img.type || 'general',
      description: img.description || '',
    }));

    const { error } = await supabase.from('inspection_images').insert(imageRecords);

    if (error) {
      console.warn('Warning: Failed to attach images:', error.message);
    }
  }

  // Get inspection items
  async getInspectionItems(bookingId) {
    const { data, error } = await supabase
      .from('inspection_items')
      .select(
        `*,
        inspection_images(id, image_url, image_type, description)`
      )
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

  // Get inspection template for vehicle type
  async getInspectionTemplate(vehicleType) {
    const { data, error } = await supabase
      .from('inspection_templates')
      .select('*')
      .eq('vehicle_type', vehicleType)
      .eq('is_active', true)
      .single();

    if (error) {
      console.warn('Could not find template:', error.message);
      return null;
    }

    return data;
  }

  // ==================== HEALTH SCORE CALCULATION ====================

  // Calculate vehicle health score with weighted categories
  calculateHealthScore(items) {
    if (!items || items.length === 0) return 0;

    // Weight categories by importance
    const categoryWeights = {
      brakes: 1.3,
      engine: 1.2,
      battery: 1.1,
      lights: 0.9,
      tyres: 1.2,
      oil: 1.0,
      general: 0.8,
    };

    const statusScores = {
      good: 100,
      fair: 60,
      poor: 20,
      'not-checked': 50,
    };

    let totalWeight = 0;
    let weightedScore = 0;

    items.forEach((item) => {
      const weight = categoryWeights[item.item_type] || 1.0;
      const score = statusScores[item.status] || 0;

      weightedScore += score * weight;
      totalWeight += weight;
    });

    return Math.round(totalWeight > 0 ? weightedScore / totalWeight : 0);
  }

  // Calculate safety score (critical components)
  calculateSafetyScore(items) {
    const safetyCategories = ['brakes', 'lights', 'battery'];
    const safetyItems = items.filter((item) => safetyCategories.includes(item.item_type));

    if (safetyItems.length === 0) return 100;

    const statusScores = { good: 100, fair: 50, poor: 0, 'not-checked': 75 };
    const avgScore = safetyItems.reduce((sum, item) => sum + (statusScores[item.status] || 0), 0);

    return Math.round(avgScore / safetyItems.length);
  }

  // Calculate performance score
  calculatePerformanceScore(items) {
    const performanceCategories = ['engine', 'tyres', 'oil'];
    const perfItems = items.filter((item) => performanceCategories.includes(item.item_type));

    if (perfItems.length === 0) return 100;

    const statusScores = { good: 100, fair: 65, poor: 30, 'not-checked': 80 };
    const avgScore = perfItems.reduce((sum, item) => sum + (statusScores[item.status] || 0), 0);

    return Math.round(avgScore / perfItems.length);
  }

  // ==================== RECOMMENDATION SYSTEM ====================

  // Generate recommendations based on inspection items
  async generateRecommendations(bookingId, items) {
    const recommendations = [];

    items.forEach((item) => {
      if (item.status === 'poor') {
        // Critical recommendations
        recommendations.push({
          category: item.category,
          priority: 'critical',
          recommendation: `Immediate attention required for ${item.category}. ${item.comments || 'Component needs replacement.'}`,
          estimated_cost: this.estimateRepairCost(item.item_type, 'poor'),
          parts_required: this.getPartsForCategory(item.item_type),
          urgency_days: 1,
        });
      } else if (item.status === 'fair') {
        // Medium priority recommendations
        recommendations.push({
          category: item.category,
          priority: 'medium',
          recommendation: `${item.category} requires maintenance soon. ${item.recommended_action || 'Schedule for next service.'}`,
          estimated_cost: this.estimateRepairCost(item.item_type, 'fair'),
          parts_required: item.parts_needed ? JSON.parse(item.parts_needed) : [],
          urgency_days: 7,
        });
      } else if (item.status === 'good' && item.comments) {
        // Low priority suggestions
        recommendations.push({
          category: item.category,
          priority: 'low',
          recommendation: `${item.category}: ${item.comments}`,
          urgency_days: 30,
        });
      }
    });

    return recommendations;
  }

  // Estimate repair cost based on category and severity
  estimateRepairCost(category, severity) {
    const costMap = {
      engine: { poor: 15000, fair: 5000 },
      brakes: { poor: 8000, fair: 3000 },
      tyres: { poor: 6000, fair: 2000 },
      battery: { poor: 5000, fair: 1500 },
      oil: { poor: 2000, fair: 500 },
      lights: { poor: 1500, fair: 500 },
      general: { poor: 3000, fair: 1000 },
    };

    return costMap[category]?.[severity] || 2000;
  }

  // Get parts needed for a category
  getPartsForCategory(category) {
    const partsMap = {
      engine: ['Engine oil', 'Oil filter', 'Coolant'],
      brakes: ['Brake pads', 'Brake fluid', 'Rotors'],
      tyres: ['Tyres', 'Wheel alignment'],
      battery: ['Battery', 'Battery terminal'],
      oil: ['Engine oil'],
      lights: ['LED bulbs', 'Light assembly'],
      general: [],
    };

    return partsMap[category] || [];
  }

  // ==================== REPORT GENERATION ====================

  // Generate comprehensive inspection report
  async generateReport(bookingId, reportData) {
    // Get all inspection items
    const items = await this.getInspectionItems(bookingId);

    const healthScore = reportData.health_score || this.calculateHealthScore(items);
    const safetyScore = reportData.safety_score || this.calculateSafetyScore(items);
    const performanceScore = reportData.performance_score || this.calculatePerformanceScore(items);

    // Determine overall condition
    const overallCondition = this.determineOverallCondition(healthScore);

    // Generate recommendations
    const recommendations = await this.generateRecommendations(bookingId, items);

    // Determine maintenance urgency
    const maintenanceUrgency = this.determineMaintainanceUrgency(
      healthScore,
      safetyScore
    );

    const { data, error } = await supabase
      .from('inspection_reports')
      .insert([
        {
          inspection_request_id: bookingId,
          health_score: healthScore,
          safety_score: safetyScore,
          performance_score: performanceScore,
          overall_condition: overallCondition,
          maintenance_urgency: maintenanceUrgency,
          recommendations: JSON.stringify(recommendations),
          notes: reportData.notes || '',
          items_count: items.length,
          estimated_repair_cost: this.calculateTotalRepairCost(recommendations),
          inspection_categories: JSON.stringify(this.categorizeItems(items)),
          generated_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    // Insert recommendations
    await this.insertRecommendations(data[0].id, recommendations);

    // Record health score history
    await this.recordHealthScoreHistory(bookingId, healthScore, safetyScore, performanceScore);

    return data[0];
  }

  // Insert recommendations into database
  async insertRecommendations(reportId, recommendations) {
    if (!recommendations || recommendations.length === 0) return;

    const recs = recommendations.map((rec) => ({
      inspection_report_id: reportId,
      category: rec.category,
      priority: rec.priority,
      recommendation: rec.recommendation,
      estimated_cost: rec.estimated_cost,
      parts_required: JSON.stringify(rec.parts_required || []),
      urgency_days: rec.urgency_days,
    }));

    const { error } = await supabase.from('inspection_recommendations').insert(recs);

    if (error) {
      console.warn('Warning: Failed to insert recommendations:', error.message);
    }
  }

  // Record health score history
  async recordHealthScoreHistory(bookingId, healthScore, safetyScore, performanceScore) {
    // Get vehicle_id from inspection_request
    const { data: booking } = await supabase
      .from('inspection_requests')
      .select('vehicle_id')
      .eq('id', bookingId)
      .single();

    if (!booking) return;

    // Get the report
    const { data: report } = await supabase
      .from('inspection_reports')
      .select('id')
      .eq('inspection_request_id', bookingId)
      .single();

    if (!report) return;

    await supabase.from('health_score_history').insert([
      {
        vehicle_id: booking.vehicle_id,
        inspection_report_id: report.id,
        health_score: healthScore,
        safety_score: safetyScore,
        performance_score: performanceScore,
      },
    ]);
  }

  // Determine overall condition
  determineOverallCondition(healthScore) {
    if (healthScore >= 85) return 'excellent';
    if (healthScore >= 70) return 'good';
    if (healthScore >= 50) return 'fair';
    if (healthScore >= 30) return 'poor';
    return 'critical';
  }

  // Determine maintenance urgency
  determineMaintainanceUrgency(healthScore, safetyScore) {
    if (safetyScore < 50 || healthScore < 30) return 'immediate';
    if (healthScore < 50) return 'urgent';
    if (healthScore < 70) return 'soon';
    return 'routine';
  }

  // Categorize items for report
  categorizeItems(items) {
    const categorized = {};

    items.forEach((item) => {
      if (!categorized[item.item_type]) {
        categorized[item.item_type] = [];
      }
      categorized[item.item_type].push({
        category: item.category,
        status: item.status,
        comments: item.comments,
      });
    });

    return categorized;
  }

  // Calculate total estimated repair cost
  calculateTotalRepairCost(recommendations) {
    return recommendations.reduce((sum, rec) => sum + (rec.estimated_cost || 0), 0);
  }

  // Get inspection report
  async getReport(bookingId) {
    const { data, error } = await supabase
      .from('inspection_reports')
      .select(
        `*,
        inspection_recommendations(id, category, priority, recommendation, estimated_cost, parts_required, urgency_days)`
      )
      .eq('inspection_request_id', bookingId)
      .maybeSingle();

    if (error) {
      throw new AppError(error.message, 400);
    }

    if (data && data.recommendations) {
      data.recommendations = JSON.parse(data.recommendations);
    }
    if (data && data.inspection_categories) {
      data.inspection_categories = JSON.parse(data.inspection_categories);
    }

    return data;
  }

  // Complete inspection
  async completeInspection(bookingId, reportData) {
    // Generate comprehensive report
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
      safetyScore: this.calculateSafetyScore(items),
      performanceScore: this.calculatePerformanceScore(items),
    };
  }

  // Get vehicle inspection history
  async getVehicleInspectionHistory(vehicleId, limit = 10) {
    const { data, error } = await supabase
      .from('health_score_history')
      .select(
        `*,
        inspection_reports(id, health_score, safety_score, performance_score, overall_condition)`
      )
      .eq('vehicle_id', vehicleId)
      .order('recorded_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }
}

module.exports = new InspectionService();
