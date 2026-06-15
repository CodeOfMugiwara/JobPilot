import { NextRequest, NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function GET(req: NextRequest) {
  try {
    const insforge = await createInsforgeServer();

    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const match = searchParams.get("match") || "all";
    const sort = searchParams.get("sort") || "found_at";
    const order = searchParams.get("order") || "desc";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));

    let query = insforge.database
      .from("jobs")
      .select("*", { count: "exact" })
      .eq("user_id", user.id);

    if (search) {
      const pattern = `%${search}%`;
      query = query.or(`company.ilike.${pattern},title.ilike.${pattern}`);
    }

    if (match === "strong") {
      query = query.gte("match_score", 80);
    } else if (match === "moderate") {
      query = query.gte("match_score", 60).lt("match_score", 80);
    }

    const ascending = order === "asc";
    if (sort === "match_score") {
      query = query.order("match_score", { ascending, nullsFirst: false });
    } else if (sort === "salary_max") {
      query = query.order("salary_max", { ascending, nullsFirst: false });
    } else {
      query = query.order("found_at", { ascending });
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      console.error("[api/jobs] query error:", error);
      return NextResponse.json(
        { success: false, error: "Failed to fetch jobs" },
        { status: 500 },
      );
    }

    const total = count ?? 0;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: {
        jobs: data || [],
        total,
        page,
        totalPages,
      },
    });
  } catch (error) {
    console.error("[api/jobs]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch jobs" },
      { status: 500 },
    );
  }
}
