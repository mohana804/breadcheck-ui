export const SelectionNames = {
  Approval: {
    criteria: 'approval_criteria',
    operator: 'operator',
    target_object: 'target_object',
    target_object_contract: 'target_object_contract',
    target_object_lineitem: 'target_object_lineitem',
    target_object_quote: 'target_object_quote',
    type: 'approval_type'
  },
  Billing: {
    cycle_start: 'billing_cycle_start',
    interval: 'billing_interval',
    ppt: 'proration_period_treatment',
    proration: 'billing_proration',
    scope: 'billing_scope',
    start_day_of_month: 'billing_day_of_month'
  },
  Clm: {
    Clause: {
      category: 'clauses_category',
      legalFactor: 'clauses_legalfactor',
      status: 'clause_status',
      subCategory: 'clauses_sub_category'
    },
    Contract: {
      category: 'contract_category',
      ownerExpirationNotice: 'contract_owner_expiration_notice',
      status: 'contract_status',
      statusCategory: 'contract_status_category',
      type: 'contract_type',
      subType: 'contract_sub_type',
      ndaDocument: 'contract_nda_document',
      commodity: 'contract_commodity',
      department: 'contract_department',
      termLength: 'contract_termlength',
      termType: 'contract_termtype',
      stageName: 'contract_stage',
      payment_terms: 'contract_payment_terms',
      termination_terms: 'contract_termination_terms',
      subtype_nda: 'nda_subtype',
      subtype_msa: 'msa_subtype',
      subtype_sow: 'sow_subtype',
      subtype_pc: 'pc_subtype',
      Template: {
        Contract: {
          category: 'contract_template_category',
          sub_category: 'contract_template_subcategory',
          language: 'contract_template_language',
          approvalStatus: 'contract_template_approvalstatus'
        }
      },
      Notes_Attachements: {
        status: 'contract_notes_attachment_status'
      }
    }
  },
  Cpq: {
    Quote: {
      billing_frequency: 'quote_billing_frequency',
      payment_term: 'quote_payment_term',
      quote_dimension: 'quote_dimension',
      quote_dimension_type: 'quote_dimension_type',
      quote_dimension_time_period: 'quote_dimension_time_period',
      status: 'quote_status'
    }
  },
  Crm: {
    Account: {
      address_type: 'address_type',
      credit_hold: 'account_credit_hold',
      partner_type: 'account_partner_type',
      shipping_hold: 'account_shipping_hold',
      status: 'account_status',
      type: 'account_type'
    },
    Activity: {
      priority: 'activity_priority',
      status: 'activity_status',
      type: 'activity_type'
    },
    Campaign: {
      status: 'campaign_status',
      type: 'campaign_type'
    },
    Contact: {
      gender: 'gender',
      gender_pronouns: 'gender_pronouns',
      prefix: 'contact_prefix',
      type: 'contact_type'
    },
    currency: 'currency',
    industry: 'industry',
    Lead: {
      status: 'lead_status'
    },
    lead_source: 'lead_source',
    Opportunity: {
      probability_of_close: 'opportunity_probability_of_close',
      stage: 'opportunity_stage',
      stage_closed: 'opportunity_stage_closed',
      stage_open: 'opportunity_stage_open',
      status: 'opportunity_status',
      type: 'opportunity_type'
    }
  },
  Dataset: {
    reference_obj_type: 'reference_obj_type',
    smart_obj_datatype: 'smart_obj_datatype',
    smart_obj_validation: 'smart_obj_validation'
  },
  Matrix: {
    adjustment_type: 'adjustment_type',
    applied_on: 'matrix_appliedOn',
    dimension_type_options: 'dimension_type_options',
    usage_collection_frequency: 'rate_matrix_usage_collection_frequency',
    usage_rolup_frequency: 'rate_matrix_usage_rolup_frequency',
    rate_matrix_entry_dimension_type: 'rate_matrix_entry_dimension_type'
  },
  Metabench: {
    custom_object: 'custom_object',
    custom_object_lookup: 'custom_object_lookup',
    custom_object_picklist: 'custom_object_picklist',
    currency: 'currency',
    rbac_resource_module: 'rbac_resource_module'
  },
  Setup: {
    Attribute: {
      type: 'attribute_type'
    },
    Pl: {
      currency: 'price_list_currency',
      scope: 'price_list_scope',
      organization: 'organization',
      account: 'account'
    },
    Pli: {
      Cons: {
        committed_usage: 'consumption_price_list_item_mtd_committed_usage',
        committed_usage_as_is_value: 'as_is',
        price_method: 'consumption_price_list_item_price_method',
        price_method_usage_value: 'usage',
        price_type: 'consumption_price_list_item_price_type',
        price_uom: 'consumption_price_list_item_price_uom',
        price_uom_each: 'consumption_price_list_item_price_uom_each',
        selling_frequency: 'consumption_price_list_item_selling_frequency',
        RateCard: {
          consumption_model: 'rate_card_consumption_model',
          price_type_discrete_value: 'discrete',
          price_type_flat_rate_value: 'flatRate',
          price_type_minimum_value: 'minimum',
          rating_period: 'rate_card_rating_period',
          rating_type: 'rate_card_rating_type',
          rating_uom: 'rate_card_rating_uom',
          recurring_value: 'recurring',
          subs_model_value: 'subscription',
          time_based_value: 'time_based',
          usage_uom: 'rate_card_usage_uom'
        }
      },
      Subs: {
        adjustment_type: 'price_list_item_adjustment_type',
        price_method: 'price_list_item_price_method',
        price_method_usage_key: 'usage',
        price_type: 'price_list_item_price_type',
        price_type_one_time: 'price_list_item_price_type_one_time',
        ramp_type: 'price_list_item_ramp_type',
        ramp_type_auto: 'price_list_item_ramp_type_auto',
        ramp_type_manual: 'price_list_item_ramp_type_manual',
        selling_frequency: 'price_list_item_selling_frequency',
        selling_frequency_one_time: 'oneTime',
        selling_uom: 'price_list_item_price_uom',
        selling_uom_other: 'other',
        transaction_unit: 'transaction_unit'
      }
    },
    PriceProfile: {
      currency: 'price_profile_currency',
      pli: 'profile_pli_fields',
      scope: 'price_profile_scope',
      type: 'profile_type'
    },
    PriceRecipe: {
      applicationType: 'recipe_application_type',
      cost_profile_method: 'cost_profile_method',
      pricingStrategy: 'recipe_deal_strategy',
      pliField: 'costrecipe_pli_fields',
      category: 'pricerecipe_pricesetting',
      category_type: 'pricerecipe_pricesetting_type',
      cost_category_type: 'costrecipe_pricesetting_type',
      scope: 'price_recipe_scope',
      price_method: {
        cost_recipe: 'cost_recipe',
        price_recipe: 'price_recipe'
      },
      price_type: {
        cumulative_range: 'cumulative_range',
        phase_recurrent: 'phase_recurrent'
      },
      profile_method: 'profile_method',
      component_type: 'component_type',
      parenthesis_type: 'parenthesis_type',
      range: {
        dimension_type: 'range_dimension_type'
      },
      recipe_type: 'recipe_type',
      recipe_rebate_type: 'pricerecipe_rebate_type',
      recipe_relative_date: 'pricerecipe_relative_date',
      recipe_use_type: 'pricerecipe_use_type',
      recipe_use: 'pricerecipe_use',
      voucher_application: 'voucher_application',
      formula_operator: 'formula_operator'
    },
    Product: {
      model: 'product_model',
      type: 'product_type',
      type_x_value: 'featurex'
    }
  },
  Qsmart: {
    plan_status: 'qsmart_plan_status',
    transaction_status: 'qsmart_transaction_status'
  },
  Rbac: {
    Policy: {
      action: 'rbac_policy_action',
      condition: 'rbac_policy_condition',
      effect: 'rbac_policy_effect',
      resource_type: 'rbac_resource_type',
      Resource: {
        account: 'account',
        always: 'always',
        ip: 'ip',
        region: 'region',
        time: 'time'
      }
    }
  },
  Template: {
    category: 'template_category',
    contractType: 'template_contract_type',
    offeringType: 'template_offering_type',
    invoiceType: 'template_invoice_type',
    userNotificationType: 'template_user_notification_type',
    approvalType: 'template_approval_type'
  },
  Trigger: {
    custom_logic_template: 'custom_logic_template',
    event: 'trigger_event',
    strategy: 'trigger_strategy',
    webhook_method_type: 'http_method'
  },
  Bag: {
    adjustment_type: 'summary_group_adjustment_type'
  }
} as const;
